// Luchadores UFC activos (últimos 24 meses) — generado desde la base de datos TRAZOPS UFC (fuente: UFCStats).
// Regenerar con build_ufc_db.py. Estadísticas de carrera en UFC; Elo calculado sobre todo el histórico desde 1994.
import fighters from '@/data/ufc_fighters.json';

export const ufcFighters = fighters;
export const ufcDivisions = [...new Set(fighters.map(f => f.weight_class))];
export default fighters;
