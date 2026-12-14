import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
// Só "/" e rotas sem prefixo redirecionam (Accept-Language → cookie NEXT_LOCALE → pt). /pt /es /en /ru são estáveis.
export default createMiddleware(routing);
export const config = { matcher: ["/((?!api|data|_next|_vercel|.*\\..*).*)"] };
