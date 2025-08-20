import jwt  from "jsonwebtoken";
import prisma from "../config/db";
import { hashPassword, verifyPassword } from "../packages/identity/services/password.service";
import { logger } from "../utils/logger";

interface userInput {
    username: string,
    tenantId: string,
    email: string,
    password: string, 
    role: string,

}
interface TenantInput {
    id?: string; 
    name: string;
}

interface LoginInput {
  email: string;
  password: string;
  tenantId: string;
}


export async function createUser(data: userInput) {
    try {
        logger.info(`Creating a new user with ${data.email}`)

        if (
            [data.tenantId, data.email, data.password, data.username, data.role].some(
                (field) => field?.trim() === ""
            )
        ) {
            throw new Error("All fields are required");
        }

        const existingUser = await prisma.user.findUnique({
            where: {
                email: data.email
            }
        })

        if (existingUser) {
            throw new Error("User aleady exists")
        }

        const tenant = await prisma.tenant.findUnique({
            where: {
                id: data.tenantId
            }
        });

        if (!tenant) {
            throw new Error("Tenant not found");
        }

        const passwordHash = await hashPassword(data.password);

        if (!passwordHash) {
            throw new Error("Password hashing failed");
        }


        const newUser = await prisma.user.create({
            data: {
                username: data.username,
                email: data.email,
                password: passwordHash, //store the hashed password
                passwordHash: passwordHash, //MAKE SURE TO REMOVE PASSWORD
                role: data.role,
                tenantId: data.tenantId

            }
        })

        logger.info(`User created with email: ${data.email}`);

        return newUser;
    } catch (error: any) {
        throw new Error(error)


    }
}


export async function createTenant(data: TenantInput) {
    try {
        if (!data.name?.trim()) {
            throw new Error("Tenant name is required");
        }

        const existingByName = await prisma.tenant.findUnique({
            where: { name: data.name },
        });

        if (existingByName) {
            throw new Error(`Tenant with name "${data.name}" already exists`);
        }


        if (data.id) {
            const existingById = await prisma.tenant.findUnique({
                where: { id: data.id },
            });

            if (existingById) {
                throw new Error(`Tenant with id ${data.id} already exists`);
            }
        }

        const tenant = await prisma.tenant.create({
            data: {
                id: data.id, 
                name: data.name,
            },
        });

        logger.info(`Tenant created: ${tenant.id}`);
        return tenant;
    } catch (error: any) {
        logger.error({ err: error }, "Error creating tenant");
        throw error;
    }
}

// export async function loginUser(data:LoginInput){
//     
// }