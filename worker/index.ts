import { createApp, type Limiter } from './app'
import { connect } from './db/connect'

export default createApp<{ DATABASE_URL: string; NEW_DEMO_LIMIT: Limiter }>(
  (env) => connect(env.DATABASE_URL),
  (env) => env.NEW_DEMO_LIMIT,
)
