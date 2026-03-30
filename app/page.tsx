"use client";

import { useState } from "react";

const ACCENT = "blue";

const SYSTEM_PROMPT = `You are an expert astronomer and exoplanet researcher specializing in Kepler mission data analysis and exoplanet discovery briefings. Generate comprehensive, detailed exoplanet discovery briefs including: planet characterization (mass, radius, orbital period, equilibrium temperature), transit photometry analysis, radial velocity data interpretation, habitability assessment (HZ calculations, ESI index), comparison with known exoplanet populations, follow-up observation recommendations, and scientific significance. Format output with clear markdown sections, tables, and bullet points. Be scientifically precise.`;

function buildUserPrompt(form: Record<string, string>): string {
  return `Generate a detailed exoplanet discovery brief and Kepler data analysis report for:

**Planet/System Name:** ${form.planetName || "Kepler-186f type world"}
**Host Star Type:** ${form.starType || "K-dwarf"}
**Discovery Method:** ${form.method || "Transit (Kepler)"}
**Planet Radius (Earth radii):** ${form.planetRadius || "1.5"}
**Orbital Period (days):** ${form.orbitalPeriod || "130"}
**Distance from Earth (pc):** ${form.distance || "150"}
**Discovery Year:** ${form.discoveryYear || "2024"}
**Habitable Zone Target:** ${form.habitable || "Yes — within habitable zone"}
**Key Science Goal:** ${form.scienceGoal || "Atmospheric characterization with JWST"}`;
}

async function queryAI(form: Record<string, string>): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(form) },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    }),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No response generated.";
}

export default function ExoplanetBriefPage() {
  const [form, setForm] = useState({
    planetName: "",
    starType: "",
    method: "",
    planetRadius: "",
    orbitalPeriod: "",
    distance: "",
    discoveryYear: "",
    habitable: "Yes — within habitable zone",
    scienceGoal: "",
  });
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const result = await queryAI(form);
      setOutput(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition`;
  const labelClass = `block text-sm font-medium text-gray-300 mb-1`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">
            🪐 <span className="text-blue-400">AI Exoplanet Brief</span> & Kepler Data Analysis
          </h1>
          <p className="text-gray-400 text-sm">
            Generate comprehensive exoplanet discovery briefings with habitability analysis, transit data interpretation, and JWST follow-up recommendations.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSubmit} className="bg-gray-900/70 border border-gray-800 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-blue-300 mb-2">Planet Parameters</h2>
            <div>
              <label className={labelClass}>Planet / System Name</label>
              <input name="planetName" value={form.planetName} onChange={handleChange} placeholder="TOI-715 b" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Host Star Type</label>
              <select name="starType" value={form.starType} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="M-dwarf">M-dwarf (Red Dwarf)</option>
                <option value="K-dwarf">K-dwarf (Orange Dwarf)</option>
                <option value="G-dwarf">G-dwarf (Sun-like)</option>
                <option value="F-dwarf">F-dwarf</option>
                <option value="Binary">Binary System</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Discovery Method</label>
              <select name="method" value={form.method} onChange={handleChange} className={inputClass}>
                <option value="">Select...</option>
                <option value="Transit (Kepler)">Transit — Kepler/K2</option>
                <option value="Transit (TESS)">Transit — TESS</option>
                <option value="Radial Velocity">Radial Velocity</option>
                <option value="Direct Imaging">Direct Imaging</option>
                <option value="Microlensing">Microlensing</option>
                <option value="Transit Timing Variations">Transit Timing Variations</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Planet Radius (Earth radii)</label>
              <input name="planetRadius" type="text" value={form.planetRadius} onChange={handleChange} placeholder="1.5" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Orbital Period (days)</label>
              <input name="orbitalPeriod" type="text" value={form.orbitalPeriod} onChange={handleChange} placeholder="130" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Distance from Earth (parsecs)</label>
              <input name="distance" type="text" value={form.distance} onChange={handleChange} placeholder="150" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Discovery Year</label>
              <input name="discoveryYear" type="text" value={form.discoveryYear} onChange={handleChange} placeholder="2024" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Habitable Zone Status</label>
              <select name="habitable" value={form.habitable} onChange={handleChange} className={inputClass}>
                <option>Yes — within habitable zone</option>
                <option>No — too hot (inner edge)</option>
                <option>No — too cold (outer edge)</option>
                <option>Unknown</option>
                <option>Partial — conservative HZ only</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Key Science Goal</label>
              <textarea name="scienceGoal" value={form.scienceGoal} onChange={handleChange} rows={2} placeholder="Atmospheric characterization with JWST MIRI" className={inputClass} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              {loading ? "Analyzing Kepler Data..." : "Generate Exoplanet Brief"}
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </form>

          <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-blue-300 mb-4">Discovery Brief Output</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none text-gray-200 whitespace-pre-wrap overflow-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <p className="text-gray-500 text-sm italic">Your exoplanet brief will appear here...</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
