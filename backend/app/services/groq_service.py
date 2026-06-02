import os
import httpx
import logging

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

async def call_groq_api(prompt: str, system_prompt: str = None, temperature: float = 0.7, max_tokens: int = 1024) -> str:
    """
    Call the Groq API securely with the robust Llama 3.3 70B model.
    Falls back to Llama 3.1 8B in case of transient errors, and then to a clean fallback string.
    """
    messages = []
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    messages.append({"role": "user", "content": prompt})

    # Try Llama-3.3-70b-versatile first, then Llama-3.1-8b-instant
    models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]
    
    async with httpx.AsyncClient(timeout=15.0) as client:
        for model in models:
            try:
                response = await client.post(
                    GROQ_API_URL,
                    headers={
                        "Authorization": f"Bearer {GROQ_API_KEY}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": model,
                        "messages": messages,
                        "temperature": temperature,
                        "max_tokens": max_tokens
                    }
                )
                if response.status_code == 200:
                    res_data = response.json()
                    return res_data["choices"][0]["message"]["content"].strip()
                else:
                    logger.warning(f"Groq Model {model} returned status {response.status_code}: {response.text}")
            except Exception as e:
                logger.error(f"Groq API error on model {model}: {e}")
                
    # If all models fail, raise an exception to trigger the caller's heuristic fallback
    raise RuntimeError("All Groq models failed to respond.")
