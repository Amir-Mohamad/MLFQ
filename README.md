# MLFQ CPU Scheduling Simulator

Operating Systems course project — web simulator for the **Multi-Level Feedback Queue** scheduler (based on OSTEP).

You can define processes, step through the schedule tick by tick, and compare MLFQ with FCFS, SJF, and Round Robin.

## Setup

Needs Python 3.11+ and Node.js 18+.

```bash
python run.py
```

On Windows use `run.bat`; on Linux/macOS use `./run.sh`.

- App: http://localhost:3000  
- API: http://127.0.0.1:8000/api/

## MLFQ rules (summary)

1. Higher priority queue runs first.  
2. Same queue → round robin with that queue’s time quantum.  
3. New processes start in the highest queue (unless you set another).  
4. Using up the quantum demotes the process one level.  
5. Every **S** time units, all processes move back to the top queue (anti-starvation).

## API

- `POST /api/simulator/run/` — run MLFQ, returns per-tick state and metrics  
- `POST /api/simulator/compare/` — same workload on four algorithms  
- `GET /api/simulator/presets/` — bundled demo workloads  

## Project layout

- `backend/` — Django + Django REST Framework, scheduling in `apps/simulator/services/`  
- `frontend/` — Next.js (App Router), TypeScript, Tailwind  

## Tests

```bash
cd backend
.venv\Scripts\python manage.py test    # Windows
# source .venv/bin/activate && python manage.py test   # Linux/macOS
```

## License

MIT — see [LICENSE](LICENSE).