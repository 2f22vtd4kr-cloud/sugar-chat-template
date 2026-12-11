# Experimental inference backends

Sugar Chat accepts any OpenAI-compatible chat-completions endpoint. The same API worker can be pointed at Groq (baseline) or a self-hosted Weightless/vLLM endpoint (experimental) without changing frontend code.

Set these server-side variables:

```dotenv
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_API_KEY=<server-side-secret>
LLM_MODEL=<Groq model id>
LLM_MAX_TOKENS=500
```

For a self-hosted Weightless endpoint, use its OpenAI-compatible `/v1` base URL, the model ID it reports from `/v1/models`, and its configured API key (or a placeholder if the endpoint does not enforce auth). Do not put provider credentials in browser variables or commit `.env` files.

## Important compatibility limit

Weightless is not a Groq-side switch. It applies activation-space projective steering to supported open-weight models inside a compatible inference runtime (the upstream project documents vLLM lanes, model-specific steering vectors, hook points, and hardware requirements). A hosted Groq API does not expose model weights or intermediate activations, so Sugar cannot attach Weightless to a Groq model by changing its API key or prompt. Use Groq as the vanilla baseline and a separately hosted, compatible Weightless/vLLM endpoint as the experimental backend.

This integration only routes requests to an already-running compatible endpoint. It does not download models, install steering vectors, provision GPUs, or disable application safety checks. Keep the experiment reversible by changing the server-side `LLM_*` variables and restarting the API.
