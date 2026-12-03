# After Bell contributor instructions

- Product: a Korean dashboard for 2027학년도 수험생 benefits and the 2027-01-08 graduation countdown.
- Keep all visitor-facing dates in Asia/Seoul. Graduation starts at 2027-01-08 00:00 KST; ceremony time has not been specified.
- Every benefit must have an attributable source URL, real eligibility and a verification date. Prefer official notices. Never recycle last year’s offers as current.
- Unknown or conflicting dates and prices must be labelled as needing confirmation. Booking deadlines and travel validity are distinct.
- Never claim the whole web is exhaustively covered or that merchants were rechecked automatically. Status recalculation is automatic; research refresh is editorial.
- Use dark theme, accessible controls, responsive Korean typography, keyboard focus and reduced-motion support.
- GitHub Actions are prohibited. Publish commits through the GitHub REST API. Cloudflare Workers Builds handles main-branch deployments.
- No credentials, personal admission-ticket images, private user context or classmate information may be committed.
- Run npm run typecheck, npm test and npm run build:vinext before release.
- This is a cf / cloudflare.config.ts project. Do not introduce Wrangler configuration or migrate to OpenNext without a concrete compatibility reason.
