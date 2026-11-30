# Pain Monitoring App

Full-stack web app where patients record pain episodes and medication and follow their history in a dashboard. Built with **React**, **Node.js/Express** and **PostgreSQL**, using **OpenEHR** for the clinical forms and **HL7 FHIR** for data exchange.

## Screenshots

| Dashboard | OpenEHR form | Patient profile |
|---|---|---|
| ![Charts](docs/charts.png) | ![Form](docs/form.png) | ![Profile](docs/profile.png) |


## Highlights

- **Forms generated from OpenEHR templates.** Each clinical form is rendered and validated from its template, without being written by hand.
- **REST API in Express** that extracts the submitted forms into a relational PostgreSQL schema, saving each form in a single transaction.
- **FHIR interoperability.** Patient, pain and medication records are converted into FHIR Bundles and sent to Mirth Connect.
- **Interactive dashboard** with a pain calendar, a body map, charts of the most frequent factors and symptoms, and a wellbeing score over time.
- **Scheduled push notifications** that remind users to log their pain.

**Tech stack:** React · Chart.js · Node.js · Express · PostgreSQL · OpenEHR · HL7 FHIR · Mirth Connect · Web Push

## Run locally

Requires Node.js 18+ and PostgreSQL 13+.

```bash
# database: create "pce_forms", then
psql -U postgres -d pce_forms -f APP_form/script_tabelas_final.sql
psql -U postgres -d pce_forms -f APP_form/dados_demo.sql   # sample data

# backend (copy .env.example to .env first)
cd APP_form/backend && npm install && npm start

# frontend
cd APP_form/frontend && npm install && npm start
```

Open `http://localhost:3000` and log in with `999999999` to see the sample data.

## Future work
 
- **Authentication.** Password login with token-based access to the API, so each patient can only see their own data.
- **Clinician view.** A separate area where health professionals follow their patients' records.
- **Docker setup** to start the database, backend and frontend with a single command.
- **Automated tests** for the API and the form extraction.


## Team

Developed by [Beatriz Amorim](https://github.com/BeatrizAmorim7), [Carolina Santos](https://github.com/a92652) and [Catarina Nunes](https://github.com/catarinnanunes) as an academic project for the Electronic Health Records course of the Master's in Biomedical Engineering (Medical Informatics), University of Minho, 2024/2025.