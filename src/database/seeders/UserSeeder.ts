import "reflect-metadata";
import "dotenv/config";
import { Connection, createConnection } from "typeorm";
import { CreateUserUseCase } from "../../modules/users/useCases/CreateUser/CreateUserUseCase";
import { IUsersRepository } from "../../modules/users/repositories/IUsersRepository";
import { UserRepository } from "../../modules/users/repositories/implementations/UserRepository";
import { BullMailQueueProvider } from "../../providers/implementations/BullMailQueueProvider";
import { mailQueue } from "../../queues/mailQueue";

const users = [
    {
        name: "Demo User One",
        email: "demo.user.one@example.com",
        password: "password123",
    },
    {
        name: "Demo User Two",
        email: "demo.user.two@example.com",
        password: "password123",
    },
    {
        name: "Demo User Three",
        email: "demo.user.three@example.com",
        password: "password123",
    },
];

export class UserSeeder {
    constructor(
        private usersRepository: IUsersRepository,
        private createUserUseCase: CreateUserUseCase
    ) {}

    async run(): Promise<void> {
        for (const userData of users) {
            const existingUser = await this.usersRepository.findByEmail(userData.email);

            if (existingUser) {
                console.info(`Skipping existing user: ${userData.email}`);
                continue;
            }

            await this.createUserUseCase.execute(userData);
            console.info(`Seeded user and queued welcome email: ${userData.email}`);
        }
    }
}

async function seedUsers(): Promise<void> {
    let connection: Connection | undefined;

    try {
        connection = await createConnection();
        const usersRepository = new UserRepository();
        const createUserUseCase = new CreateUserUseCase(
            usersRepository,
            new BullMailQueueProvider()
        );

        await new UserSeeder(usersRepository, createUserUseCase).run();
    } finally {
        try {
            if (connection) {
                await connection.close();
            }
        } finally {
            await mailQueue.close();
        }
    }
}

if (require.main === module) {
    seedUsers().catch((error: unknown) => {
        console.error("Failed to seed users:", error);
        process.exitCode = 1;
    });
}
