/**
 * @typedef {Object} Fighter
 * @property {string} id
 * @property {string} name
 * @property {string} [nickname]
 * @property {string} record - e.g., "27-1-0 (1 NC)"
 * @property {number} age
 * @property {number} height_cm
 * @property {number} weight_kg
 * @property {number} reach_cm
 * @property {string} stance - "Orthodox", "Southpaw"
 * @property {number} significant_strikes_landed_per_min
 * @property {number} significant_striking_accuracy
 * @property {number} significant_strikes_absorbed_per_min
 * @property {number} significant_strike_defence
 * @property {number} average_takedowns_landed_per_15_min
 * @property {number} takedown_accuracy
 * @property {number} takedown_defense
 * @property {number} average_submissions_attempted_per_15_min
 */

/**
 * @typedef {Object} Fight
 * @property {string} id
 * @property {string} event_id
 * @property {string} fighter1_id
 * @property {string} fighter2_id
 * @property {string} weight_class
 * @property {string} status - "scheduled", "completed"
 * @property {string} [result]
 * @property {string} scheduled_date
 */

/**
 * @typedef {Object} UFCEvent
 * @property {string} id
 * @property {string} name
 * @property {string} date
 * @property {string} location
 * @property {string} venue
 */

/**
 * @typedef {Object} FootballTeam
 * @property {string} id
 * @property {string} name
 * @property {string} country
 * @property {string} league_id
 * @property {string} venue_name
 * @property {number} venue_capacity
 * @property {string} manager_name
 */

/**
 * @typedef {Object} FootballMatch
 * @property {string} id
 * @property {string} league_id
 * @property {string} home_team_id
 * @property {string} away_team_id
 * @property {string} match_date
 * @property {string} status
 * @property {number|null} home_score
 * @property {number|null} away_score
 * @property {string} referee
 */

/**
 * @typedef {Object} FootballLeague
 * @property {string} id
 * @property {string} name
 * @property {string} country
 * @property {string} season
 */

/**
 * @typedef {Object} NBAPlayer
 * @property {string} id
 * @property {string} full_name
 * @property {string} team_id
 * @property {string} position
 * @property {number} jersey_number
 * @property {number} height_ft
 * @property {number} height_in
 * @property {number} weight_lbs
 * @property {string} date_of_birth
 * @property {string} college
 */

/**
 * @typedef {Object} NBATeam
 * @property {string} id
 * @property {string} name
 * @property {string} abbreviation
 * @property {string} city
 * @property {string} conference
 * @property {string} division
 */

/**
 * @typedef {Object} NBAGame
 * @property {string} id
 * @property {string} home_team_id
 * @property {string} away_team_id
 * @property {string} game_date
 * @property {string} status
 * @property {number|null} home_team_score
 * @property {number|null} away_team_score
 * @property {string} venue
 */

/**
 * @typedef {Object} Prediction
 * @property {string} id
 * @property {string} user_id
 * @property {string} sport
 * @property {string} event_name
 * @property {string} competitor_a
 * @property {string} competitor_b
 * @property {Object} prediction_details - JSONB
 * @property {Object} recommendation - JSONB
 * @property {string} status - "pending", "won", "lost"
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} UserFeedback
 * @property {string} id
 * @property {string} user_id
 * @property {string} prediction_id
 * @property {string} result - "accurate", "inaccurate"
 * @property {string} notes
 * @property {string} created_at
 */

/**
 * @typedef {Object} Settings
 * @property {string} id
 * @property {string} user_id
 * @property {boolean} simulation_mode
 * @property {number} bankroll
 * @property {number} kelly_fraction
 * @property {number} min_edge
 * @property {number} max_risk
 * @property {string} ai_model
 * @property {number} ai_temperature
 * @property {number} ai_max_tokens
 */

/**
 * @typedef {Object} APIKey
 * @property {string} id
 * @property {string} service_name
 * @property {string} api_key
 * @property {number} usage_limit
 * @property {string} last_used
 */

/**
 * @typedef {Object} SyncLog
 * @property {string} id
 * @property {string} service_name
 * @property {string} status - "SUCCESS", "FAILURE"
 * @property {string} message
 * @property {number} records_added
 * @property {number} records_updated
 * @property {number} sync_duration_ms
 */

/**
 * @typedef {Object} Alert
 * @property {string} id
 * @property {string} type - "VALUE_OPPORTUNITY", "INJURY_UPDATE"
 * @property {string} message
 * @property {Object} details - JSONB
 * @property {string} severity - "LOW", "MEDIUM", "HIGH"
 * @property {boolean} is_read
 */

// This file is for JSDoc type definitions and does not export anything.
// It helps with code intelligence in VSCode and other editors.
export {};