jest.mock("../../queues/mailQueue", () => ({
    mailQueue: {
        close: jest.fn(),
    },
}));

import { User } from "../../modules/users/entities/User";
import { IUsersRepository, IUserRequestDTO } from "../../modules/users/repositories/IUsersRepository";
import { CreateUserUseCase } from "../../modules/users/useCases/CreateUser/CreateUserUseCase";
import { IMailQueueProvider } from "../../providers/IMailQueueProvider";
import { UserSeeder } from "./UserSeeder";

describe("UserSeeder", () => {
    it("does not create or enqueue users again when run repeatedly", async () => {
        const usersByEmail = new Map<string, User>();
        const usersRepository = {
            findById: jest.fn(),
            findByEmail: jest.fn(async (email: string) => usersByEmail.get(email) as User),
            create: jest.fn(async (data: IUserRequestDTO) => {
                const user = Object.assign(new User(), data);
                usersByEmail.set(user.email, user);
                return user;
            }),
            update: jest.fn(),
            destroy: jest.fn(),
            list: jest.fn(),
        } as jest.Mocked<IUsersRepository>;
        const mailQueueProvider: jest.Mocked<IMailQueueProvider> = {
            enqueue: jest.fn().mockResolvedValue(undefined),
        };
        const createUserUseCase = new CreateUserUseCase(usersRepository, mailQueueProvider);
        const seeder = new UserSeeder(usersRepository, createUserUseCase);
        const info = jest.spyOn(console, "info").mockImplementation(() => undefined);

        try {
            await seeder.run();
            await seeder.run();
        } finally {
            info.mockRestore();
        }

        expect(usersByEmail.size).toBe(3);
        expect(usersRepository.create).toHaveBeenCalledTimes(3);
        expect(mailQueueProvider.enqueue).toHaveBeenCalledTimes(3);
    });
});
