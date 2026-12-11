# City 311 API quick guide

## Start

```powershell
python -m pip install -r requirements.txt
python app.py
```

Keep the terminal open. Visit `http://127.0.0.1:5000/api/health` to confirm the server is running.

## Test with PowerShell

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
Invoke-RestMethod http://127.0.0.1:5000/api/departments
Invoke-RestMethod http://127.0.0.1:5000/api/complaints
```

The browser module now sends new complaints to `POST /api/complaints`, loads records from `GET /api/complaints`, updates admin status through `PATCH /api/complaints/<id>`, and tracks a complaint through `GET /api/complaints/<id>`.

## Important

The OTP remains simulated and the government authority connection is not live. Add real email/SMS provider credentials only through server-side environment variables, never in browser JavaScript. Protect admin routes with authentication before using real citizen information.
