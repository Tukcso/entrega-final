export const authorizeRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) return res.status(401).send({ error: "No autenticado" });
        if (!roles.includes(req.user.role)) {
            return res.status(403).send({ error: "No tienes permisos para esta acción" });
        }
        next();
    };
};