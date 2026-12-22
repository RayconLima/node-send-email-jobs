import { IMessage } from "./IMailProvider";

export interface IMailQueueProvider {
    enqueue(message: IMessage): Promise<void>;
}
