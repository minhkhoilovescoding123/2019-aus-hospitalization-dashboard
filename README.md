# 2019 Traffic Hospitalization in Australia Dashboard

## Project Details
- **Project Name:** 2019 Traffic Hospitalization in Australia Dashboard
- **Unit:** Data Visualization
- **Semester/Year:** Semester 1, 2026
- **Institution:** Swinburne University of Technology
- **Students Involved:** Andy Truong, Dang Nguyen (Team: dv06_t02)

## AI Declaration
*Please note: Artificial Intelligence (AI) tools were used during the development of this project to assist with coding, debugging, documentation drafting, and structural organization.*

## Tech Stack
- **Frontend Core:** HTML5, CSS3, Vanilla JavaScript
- **Data Visualization Library:** D3.js (v7)
- **Data Processing & Transformation:** KNIME Analytics Platform (Workflows provided in the `knime-workflow/` folder)

## How to Use this Dashboard

### 1. Prerequisites
- A modern web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, or Apple Safari).
- A local web server is highly recommended to view the dashboard properly due to browser security restrictions (CORS) when fetching local `.csv` or `.txt` data files.

### 2. Running the Dashboard
1. Clone or download the project files to your local machine.
2. Open a terminal or command prompt, and navigate to the project's root folder (`2026-data-vis-project-dv06_t02`).
3. Start a local development server. For example:
   - **Using Python 3:** Run `python -m http.server 8000`
   - **Using Node.js (http-server):** Run `npx http-server`
   - **Using VS Code:** Install the "Live Server" extension and click "Go Live" while viewing `index.html`.
4. Open your web browser and navigate to `http://localhost:8000` (or the port provided by your server).

### 3. Interacting with the Dashboard
- **Filtering Data:** Use the dropdown menus located at the top of the dashboard to filter the visualizations by **Sex**, **Age group**, and **Road user**.
- **Resetting Filters:** Click the "Reset filters" button at any time to clear your selections and return to the default overview.
- **Visualizations Included:**
  - **KPI Cards:** High-level summary of the dataset.
  - **Monthly Trend:** A line chart displaying hospitalization trends over the months of 2019.
  - **Admissions by Age and Gender:** Bar charts breaking down the demographic data.
  - **Top 5 Road Users:** Visual breakdown of the most frequently involved road user types.
