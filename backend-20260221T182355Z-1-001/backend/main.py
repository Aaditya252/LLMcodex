"""
VectorShift-style No-Code AI Workflow Backend
API validation and agent execution for multiple providers.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Tuple
import httpx
import os

app = FastAPI(title="VectorShift Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Request/Response Models ---

class ValidateRequest(BaseModel):
    provider: str = "openai"
    api_key: str
    base_url: Optional[str] = None


class ValidateResponse(BaseModel):
    valid: bool
    message: str


class RunRequest(BaseModel):
    node_id: str
    provider: str = "openai"
    model: str = "gpt-3.5-turbo"
    api_key: str
    base_url: Optional[str] = None
    prompt: str
    instructions: Optional[str] = None
    inputs: Optional[list] = None


class RunResponse(BaseModel):
    result: str
    usage: Optional[dict] = None


# --- Provider base URL mapping ---

DEFAULT_BASE_URLS = {
    "openai": "https://api.openai.com/v1",
    "anthropic": "https://api.anthropic.com/v1",
    "cohere": "https://api.cohere.ai/v1",
    "aws": "https://bedrock-runtime.us-east-1.amazonaws.com",
    "google": "https://generativelanguage.googleapis.com/v1beta",
    "azure": None,  # Azure uses custom endpoints
    "perplexity": "https://api.perplexity.ai",
    "xai": "https://api.x.ai/v1",
    "custom": None,
}


def get_chat_url(base_url: Optional[str], provider: str) -> str:
    """Resolve base URL for chat completions."""
    url = base_url or DEFAULT_BASE_URLS.get(provider) or "https://api.openai.com/v1"
    if not url.endswith("/"):
        url += "/"
    return url.rstrip("/")


def get_auth_header(provider: str, api_key: str) -> dict:
    """Return appropriate auth header per provider."""
    if provider == "anthropic":
        return {"x-api-key": api_key, "anthropic-version": "2023-06-01"}
    if provider in ("cohere", "perplexity", "xai"):
        return {"Authorization": f"Bearer {api_key}"}
    return {"Authorization": f"Bearer {api_key}"}


async def validate_openai_compatible(provider: str, api_key: str, base_url: Optional[str]) -> Tuple[bool, str]:
    """Validate API key by calling OpenAI-compatible /models or /chat/completions."""
    url_base = get_chat_url(base_url, provider)
    headers = get_auth_header(provider, api_key)
    headers["Content-Type"] = "application/json"

    # Try /models first (lighter)
    models_url = f"{url_base}/models"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.get(models_url, headers=headers)
            if r.status_code == 200:
                return True, "API key is valid"
    except Exception:
        pass

    # Fallback: minimal chat completion
    chat_url = f"{url_base}/chat/completions"
    payload = {
        "model": "gpt-3.5-turbo",
        "messages": [{"role": "user", "content": "Hi"}],
        "max_tokens": 5,
    }
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.post(chat_url, json=payload, headers=headers)
            if r.status_code == 200:
                return True, "API key is valid"
            data = r.json() if r.text else {}
            err = data.get("error", {}).get("message", r.text or str(r.status_code))
            return False, err
    except Exception as e:
        return False, str(e)


@app.get("/")
def read_root():
    return {"name": "VectorShift Backend", "status": "ok", "version": "1.0.0"}


@app.post("/api/validate", response_model=ValidateResponse)
async def validate_api(req: ValidateRequest):
    """Validate API key for the given provider."""
    if not req.api_key or not req.api_key.strip():
        raise HTTPException(status_code=400, detail="API key is required")

    valid, message = await validate_openai_compatible(
        req.provider, req.api_key.strip(), req.base_url
    )
    return ValidateResponse(valid=valid, message=message)


@app.post("/api/run", response_model=RunResponse)
async def run_agent(req: RunRequest):
    """Run the agent with the given prompt and return the result."""
    if not req.api_key or not req.api_key.strip():
        raise HTTPException(status_code=400, detail="API key is required")

    if not req.prompt or not req.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt is required")

    url_base = get_chat_url(req.base_url, req.provider)
    chat_url = f"{url_base}/chat/completions"
    headers = get_auth_header(req.provider, req.api_key.strip())
    headers["Content-Type"] = "application/json"

    payload = {
        "model": req.model,
        "messages": [
            {"role": "system", "content": req.instructions or "You are a helpful assistant."},
            {"role": "user", "content": req.prompt.strip()},
        ],
        "max_tokens": 2048,
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            r = await client.post(chat_url, json=payload, headers=headers)
            data = r.json()

            if r.status_code != 200:
                err = data.get("error", {})
                msg = err.get("message", data.get("detail", r.text or str(r.status_code)))
                if isinstance(msg, list):
                    msg = msg[0].get("msg", str(msg))
                raise HTTPException(status_code=r.status_code, detail=msg)

            choice = data.get("choices", [{}])[0]
            content = choice.get("message", {}).get("content", "")
            usage = data.get("usage")
            usage_info = None
            if usage:
                usage_info = {
                    "prompt_tokens": usage.get("prompt_tokens", 0),
                    "completion_tokens": usage.get("completion_tokens", 0),
                    "total_tokens": usage.get("total_tokens", 0),
                }
            return RunResponse(result=content, usage=usage_info)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class WorkflowRequest(BaseModel):
    nodes: list
    edges: list


@app.post("/api/workflow/run")
async def run_workflow(workflow: WorkflowRequest):
    """Run entire workflow (nodes + edges) and return outputs for each agent node."""
    nodes = workflow.nodes or []
    edges = workflow.edges or []

    results = []
    for node in nodes:
        nt = node.get("type") or node.get("data", {}).get("nodeType")
        if nt not in ("agent", "openai", "anthropic", "cohere", "custom"):
            continue

        data = node.get("data", {})
        api_key = data.get("apiKey", "").strip()
        if not api_key:
            results.append({"node_id": node.get("id"), "error": "API key not configured"})
            continue

        inputs = data.get("inputs") or []
        instructions = data.get("instructions") or "You are a helpful assistant."
        prompt = " ".join((i.get("value") or "").strip() for i in inputs)
        if not prompt:
            prompt = instructions

        req = RunRequest(
            node_id=node.get("id", ""),
            provider=data.get("provider", "openai"),
            model=data.get("model", "gpt-3.5-turbo"),
            api_key=api_key,
            base_url=data.get("baseUrl") or None,
            prompt=prompt,
            instructions=instructions,
            inputs=inputs,
        )
        try:
            res = await run_agent(req)
            results.append({"node_id": node.get("id"), "result": res.result, "usage": res.usage})
        except HTTPException as ex:
            results.append({"node_id": node.get("id"), "error": ex.detail})
        except Exception as ex:
            results.append({"node_id": node.get("id"), "error": str(ex)})

    return {"results": results}
