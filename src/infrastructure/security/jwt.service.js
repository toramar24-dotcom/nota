2026-04-25 16:00:29.000 [info] [main] Registration level: Info

export default class JwtService {
    static generateToken(payload) {
        // definiremos que vamos a poner ahi  {id ,  email,  role }
        return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "4h" });
    }
    static verifyToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error("Invalid token");
        }
    }
}