const express = require('express');
const cors = require('cors');
const { exec, execSync } = require('child_process');
const si = require('systeminformation');
const app = express();
app.use(cors());
app.use(express.json());

app.post('/speak', (req, res) => {
  const text = req.body.text?.replace(/"/g, '').replace(/'/g, '').slice(0, 500) || '';
  exec(`say "${text}"`, () => res.json({ ok: true }));
});

app.post('/stop', (req, res) => {
  try { execSync('killall say'); } catch(e) {}
  res.json({ ok: true });
});

app.get('/stats', async (req, res) => {
  try {
    const [cpu, mem, battery] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.battery(),
    ]);
    res.json({
      cpuLoad: Math.round(cpu.currentLoad),
      ramUsed: Math.round(mem.active / mem.total * 100),
      ramUsedGB: (mem.active / 1024 / 1024 / 1024).toFixed(1),
      ramTotalGB: (mem.total / 1024 / 1024 / 1024).toFixed(1),
      battery: battery.percent,
      charging: battery.isCharging,
    });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3001, () => console.log('PAM Voice Server running on port 3001'));