import { compare } from "bcrypt";
import { User } from "../../entities/User";
import { IMailQueueProvider } from "../../../../providers/IMailQueueProvider";
import { IUsersRepository } from "../../repositories/IUsersRepository";
import { CreateUserUseCase } from "./CreateUserUseCase";

const makeUsersRepository = (): jest.Mocked<IUsersRepository> => ({
    findById: jest.fn(),
    findByEmail: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
    list: jest.fn(),
});

describe("CreateUserUseCase", () => {
    it("creates a user with a hashed password and enqueues a welcome email", async () => {
        const usersRepository = makeUsersRepository();
        const mailQueueProvider: jest.Mocked<IMailQueueProvider> = {
            enqueue: jest.fn().mockResolvedValue(undefined),
        };
        const input = {
            name: "Ada Lovelace",
            email: "ada@example.com",
            password: "plain-password",
        };
        usersRepository.findByEmail.mockResolvedValue(undefined as unknown as User);
        usersRepository.create.mockImplementation(async data =>
            Object.assign(new User(), data)
        );

        const useCase = new CreateUserUseCase(usersRepository, mailQueueProvider);
        const createdUser = await useCase.execute(input);

        expect(await compare(input.password, createdUser.password)).toBe(true);
        expect(createdUser.password).not.toBe(input.password);
        expect(usersRepository.create).toHaveBeenCalledWith({
            ...input,
            password: createdUser.password,
        });
        expect(mailQueueProvider.enqueue).toHaveBeenCalledWith({
            to: { name: input.name, email: input.email },
            from: { name: "Alphatec", email: "send-email@alphatec.com" },
            subject: `Bem vindo ${input.name}`,
            body: `Olá ${input.name}, seja bem vindo a nossa plataforma`,
        });
    });

    it("rejects an email that already belongs to a user", async () => {
        const usersRepository = makeUsersRepository();
        const mailQueueProvider: jest.Mocked<IMailQueueProvider> = {
            enqueue: jest.fn().mockResolvedValue(undefined),
        };
        const existingUser = Object.assign(new User(), {
            name: "Ada Lovelace",
            email: "ada@example.com",
            password: "hashed-password",
        });

        usersRepository.findByEmail.mockResolvedValue(existingUser);

        const useCase = new CreateUserUseCase(usersRepository, mailQueueProvider);

        await expect(
            useCase.execute({
                name: "Ada Lovelace",
                email: "ada@example.com",
                password: "plain-password",
            })
        ).rejects.toThrow("User already exists.");
        expect(usersRepository.create).not.toHaveBeenCalled();
        expect(mailQueueProvider.enqueue).not.toHaveBeenCalled();
    });
});
