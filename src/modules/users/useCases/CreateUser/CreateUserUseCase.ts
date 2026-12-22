import { User } from "../../entities/User";
import { IMailQueueProvider } from "../../../../providers/IMailQueueProvider";
import { IUserRequestDTO, IUsersRepository } from "../../repositories/IUsersRepository"
import { hash } from "bcrypt";

export class CreateUserUseCase {
    constructor(
        private usersRepositories   : IUsersRepository,
        private mailQueueProvider  : IMailQueueProvider
    ) {}
    
    async execute(data: IUserRequestDTO): Promise<User> {
        const userAlreadyExists = await this.usersRepositories.findByEmail(data.email);
        
        if (userAlreadyExists) {
            throw new Error("User already exists.");
        }

        const user = await this.usersRepositories.create({
            name    : data.name,
            email   : data.email,
            password: await hash(data.password,8),
        });

        await this.mailQueueProvider.enqueue({
            to: {
                name: data.name,
                email: data.email,
            },
            from: {
                name: 'Alphatec',
                email: `send-email@alphatec.com`,
            },
            subject: `Bem vindo ${data.name}`,
            body: `Olá ${data.name}, seja bem vindo a nossa plataforma`
        })

        return user;
    }
}