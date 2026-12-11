# City 311 upgrade notes

## Added in this version
- Separate **Take photo** and **Choose from gallery** actions.
- Camera input requests an environment-facing camera where supported (`capture="environment"`). Desktop browsers may show a file picker instead.
- Shared validation/compression/preview flow for both image inputs.
- Suggested department is shown when a category is selected.
- Department suggestion is saved on each complaint.
- Admin review has a department queue filter and shows the routed department.

## Prototype routing map
- Garbage / sanitation -> Sanitation Department
- Water leakage -> Water Supply & Drainage Department
- Drainage / sewer -> Water Supply & Drainage Department
- Pothole / road damage -> Public Works Department
- Streetlight issue -> Electrical Department
- Other -> General Administration

These are configurable demo mappings, not a verified official routing directory. Confirm current jurisdiction and department ownership with the relevant authority before real deployment.

## Important limitations
The current module is still a static frontend demo. Data remains in browser localStorage; OTP is displayed on-screen and is not sent; admin actions have no authentication; department routing does not contact government systems. GPS/photo are supporting evidence only. A real deployment needs the Flask API/database, secure authentication, authorized officer accounts, a secure evidence-storage service, and official integration permission.
