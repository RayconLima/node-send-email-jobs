import Queue from "bull";
import { IMessage } from "../providers/IMailProvider";

export const mailQueue = new Queue<IMessage>("send-email", {
    redis: {
        host: process.env.REDIS_HOST || "localhost",
        port: Number(process.env.REDIS_PORT) || 6379,
    },
});
