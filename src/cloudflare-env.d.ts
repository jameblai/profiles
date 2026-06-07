declare namespace Cloudflare {
  interface Env {
    BETTER_AUTH_SECRET: string
    DB: D1Database
    MEDIA: R2Bucket
  }
}
