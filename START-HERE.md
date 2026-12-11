# Start here

Read [the problem statement](PS.md). Start the dashboard and SQLite API from this folder with Python 3.10 or newer:

```sh
pip install -r requirements.txt
python app.py
```

Open [City 311 Dashboard](http://127.0.0.1:5000/). (For frontend-only demo mode without SQLite persistence, you can also run `npx serve .` or `python -m http.server 8000 --bind 127.0.0.1`.)

1. Filter to one borough and one problem. Check what changes in the charts and the request log.
2. Pick an open request and a closed request. Look at the creation and closure information before drawing a conclusion from the summary.
3. Try **Clear filters**, then **Open CSV** with another extract that has the same columns.

See [README.md](README.md), [IDEAS.md](IDEAS.md), and [DATA_SOURCE.md](DATA_SOURCE.md). The bundled figures describe the sample, which contains the first 2,000 requests from each of four selected days.
