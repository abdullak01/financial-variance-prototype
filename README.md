# Financial Variance & Reporting Platform Prototype

This is a static clickable prototype built for stakeholder review and UX validation.

## Features
- **Hierarchy Dashboard**: KPI snapshot and top variances.
- **Variance Analysis Workspace**: Inline editing of explanations and status, coding error flagging.
- **Monthly Operational Review**: Action plan management for controllable variances.
- **CFO Report Builder**: Executive report assembly and preview.
- **Global State**: Entity and period selection persist across pages via localStorage.
- **Mock Data**: All data is loaded from JSON files in the `/mocks` folder.

## How to Run Locally
1. Ensure you have Python installed.
2. Open a terminal in the `/prototype` directory.
3. Run the following command:
   ```bash
   python3 -m http.server 8000
   ```
4. Open your browser and navigate to:
   [http://localhost:8000](http://localhost:8000)

## Project Structure
- `index.html`: Hierarchy Dashboard
- `variance.html`: Variance Analysis Workspace
- `ops.html`: Monthly Operational Review
- `cfo.html`: CFO Report Builder
- `assets/styles.css`: Global styling
- `assets/app.js`: Core logic and state management
- `mocks/`: JSON data files
