# MLFQ Simulator

Web UI for the multi-level feedback queue scheduler we cover in Operating Systems (OSTEP Ch. 8). I built this to see demotions, priority boost, and preemption instead of only drawing timelines on paper.

Backend is Django — it runs the simulation and returns one JSON snapshot per clock tick. Frontend is Next.js + Tailwind; Framer Motion moves the process pills between queues when you step through time.

## Run it

Python 3.11+ and Node 18+.

```bash
python run.py
```

Windows: `run.bat`. The script creates `backend/.venv`, runs migrations, and starts Django on :8000 and Next on :3000.

http://localhost:3000 — UI  
http://127.0.0.1:8000/api/ — API

## Notes

- Use the table to add processes (arrival, burst, optional starting queue). **Run Simulation** hits `POST /api/simulator/run/`.
- **Compare Algorithms** sends the same workload through MLFQ, FCFS, SJF, and round robin (`POST /api/simulator/compare/`).
- Demo workloads are hard-coded in `backend/apps/simulator/services/preset_seed.py`; list endpoint is `GET /api/simulator/presets/`.
- Scheduler logic lives in `backend/apps/simulator/services/mlfq_engine.py` if you want to read the rules in code.

## Tests

```bash
cd backend
python manage.py test
```

(Use the venv python if `run.py` already created it.)

MIT — see LICENSE.