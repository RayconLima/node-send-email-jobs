import { BullMailQueueProvider } from "../../../../providers/implementations/BullMailQueueProvider";
import { UserRepository } from "../../repositories/implementations/UserRepository";
import { CreateUserController } from "./CreateUserController";
import { CreateUserUseCase } from "./CreateUserUseCase";

const mailQueueProvider = new BullMailQueueProvider();

export default (): CreateUserController => {
    const userRepository        = new UserRepository();

    const createUserUseCase     = new CreateUserUseCase(userRepository, mailQueueProvider);

    const createUserController  = new CreateUserController(createUserUseCase);

    return createUserController;
}