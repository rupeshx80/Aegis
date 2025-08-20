import { Router } from "express";
import { createTenant, createUser } from "../user.controller";

const router = Router();

router.post("/create", async (req, res) => {
    try {
        const { username, tenantId, email, password, role } = req.body;

        if (!username || !tenantId || !email || !password || !role) {
            return res.status(400).json({ 
                error: "All fields are required: username, tenantId, email, password, role" 
            });
        }

        const user = await createUser({
            username,
            tenantId,
            email,
            password,
            role,
        });

        return res.status(201).json({ 
            message: "User created successfully", 
            user 
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

router.post("/create-tenant", async (req, res) => {
    try {
        const { id, name } = req.body;

        if (!name) {
            return res.status(400).json({ 
                error: "Tenant name is required" 
            });
        }

        const tenant = await createTenant({ id, name });

        return res.status(201).json({ 
            message: "Tenant created successfully", 
            tenant 
        });
    } catch (error: any) {
        return res.status(400).json({ error: error.message });
    }
});

export default router;