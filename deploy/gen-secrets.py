"""Fill a self-hosted Supabase .env with fresh secrets. Run once on the server: python3 gen-secrets.py <.env.example> <.env>

Prints nothing secret. Writes the .env with mode 600.
"""
import base64, hashlib, hmac, json, os, re, secrets, sys, time

src, dst = sys.argv[1], sys.argv[2]
env = open(src).read()


def b64url(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def jwt(payload: dict, secret: str) -> str:
    head = b64url(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    body = b64url(json.dumps(payload, separators=(",", ":")).encode())
    sig = hmac.new(secret.encode(), f"{head}.{body}".encode(), hashlib.sha256).digest()
    return f"{head}.{body}.{b64url(sig)}"


jwt_secret = secrets.token_hex(32)
now = int(time.time())
exp = now + 10 * 365 * 24 * 3600

values = {
    "POSTGRES_PASSWORD": secrets.token_hex(24),
    "JWT_SECRET": jwt_secret,
    "ANON_KEY": jwt({"role": "anon", "iss": "supabase", "iat": now, "exp": exp}, jwt_secret),
    "SERVICE_ROLE_KEY": jwt({"role": "service_role", "iss": "supabase", "iat": now, "exp": exp}, jwt_secret),
    "DASHBOARD_PASSWORD": secrets.token_urlsafe(18),
    "SECRET_KEY_BASE": secrets.token_hex(32),
    "REALTIME_DB_ENC_KEY": secrets.token_hex(8),
    "VAULT_ENC_KEY": secrets.token_hex(16),
    "PG_META_CRYPTO_KEY": secrets.token_hex(16),
    "LOGFLARE_PUBLIC_ACCESS_TOKEN": secrets.token_hex(24),
    "LOGFLARE_PRIVATE_ACCESS_TOKEN": secrets.token_hex(24),
    "POOLER_TENANT_ID": "wish-you-knew",
    "MINIO_ROOT_PASSWORD": secrets.token_hex(16),
    "SUPABASE_PUBLIC_URL": "http://10.0.0.46:8000",
    "API_EXTERNAL_URL": "http://10.0.0.46:8000/auth/v1",
    "STUDIO_DEFAULT_PROJECT": "Wish You Knew",
    "DISABLE_SIGNUP": "true",
    "ENABLE_PHONE_SIGNUP": "false",
}

for key, value in values.items():
    env, n = re.subn(rf"(?m)^{key}=.*$", f"{key}={value}", env)
    if n != 1:
        sys.exit(f"{key} not found exactly once")

fd = os.open(dst, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(env)
print("wrote", dst)
