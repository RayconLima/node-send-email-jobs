import { IMessage } from "../IMailProvider";
import { IMailQueueProvider } from "../IMailQueueProvider";
import { mailQueue } from "../../queues/mailQueue";

export class BullMailQueueProvider implements IMailQueueProvider {
    async enqueue(message: IMessage): Promise<void> {
        await mailQueue.add(message, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            removeOnComplete: true,
        });
    }
}
