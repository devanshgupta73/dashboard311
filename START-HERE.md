# Start here

<<<<<<< HEAD
Read [the problem statement](PS.md). Start the dashboard from this folder with Python 3.10 or newer.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [City 311 Dashboard](http://127.0.0.1:8000/). If port 8000 is in use, change it in both places.
=======
Read [the problem statement](PS.md). Start the dashboard and API from this folder with Python 3.10 or newer. Install dependencies once, then run Flask:

```sh
python -m pip install -r requirements.txt
python app.py
```

Open [City 311 Dashboard](http://127.0.0.1:5000/). Do not use `python -m http.server` for the API-connected version.
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f

1. Filter to one borough and one problem. Check what changes in the charts and the request log.
2. Pick an open request and a closed request. Look at the creation and closure information before drawing a conclusion from the summary.
3. Try **Clear filters**, then **Open CSV** with another extract that has the same columns.

See [README.md](README.md), [IDEAS.md](IDEAS.md), and [DATA_SOURCE.md](DATA_SOURCE.md). The bundled figures describe the sample, which contains the first 2,000 requests from each of four selected days.
<<<<<<< HEAD
=======


## Try Person 3 features

Open the main dashboard and click **Trust & Verification** in the header. Submit a demo complaint, capture GPS, attach a photo, verify the demo OTP, then review it from the Admin review tab. Use the generated C311 reference to test complaint tracking. See README.md for prototype limitations.


## Person 3 quick test checklist

1. Open **Trust & Verification** from the dashboard.
2. Enter a reporter, email, category, area and description.
3. Select **Generate OTP** and use the displayed demo code within five minutes, then select **Verify**.
4. Select **Use my GPS location** and allow browser permission.
5. Attach a JPG, PNG or WEBP photo (maximum 4 MB).
6. Submit the report and save its `C311-...` reference.
7. Submit another report with the same category and same area, or within 250 metres. The duplicate warning should appear before submission and the report should be flagged in Admin review.
8. In **Admin review**, approve the report, move it to **In Progress**, then **Resolved**. Try **Reject** on another report and enter a reason.
9. Use **Track complaint** with the reference ID to see the latest status.

Complaints are stored in the local SQLite database (`city311.db`). OTP is simulated and is not sent by email.


## Latest upgrade: camera + department routing
In `person3.html`, use **Take photo** on a supported phone/browser or **Choose from gallery**. Select a complaint category to see its suggested department. In **Admin review**, use the Department queue filter to view the matching demo queue. See `UPGRADE-NOTES.md` for the routing map and limitations.
>>>>>>> fea9a6b3999b3a9ca1842637b35ce396b8349d5f
