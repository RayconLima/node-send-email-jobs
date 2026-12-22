import "dotenv/config";
import { IMessage, IMailProvider } from "../providers/IMailProvider";
import { MailtrapProvider } from "../providers/implementations/MailtrapProvider";
import { mailQueue } from "./mailQueue";

export async function processPendingEmails(mailProvider: IMailProvider): Promise<void> {
    let processor: Promise<void> | undefined;
    let removeListeners = (): void => {};

    try {
        const pendingJobs = await mailQueue.getWaiting();

        if (pendingJobs.length === 0) {
            console.info("Não há e-mails pendentes na fila.");
            return;
        }

        const pendingJobIds = new Set(pendingJobs.map((job) => String(job.id)));
        let onCompleted: ((jobId: string) => void) | undefined;
        let onFailed: ((jobId: string, error: string) => void) | undefined;
        removeListeners = (): void => {
            if (onCompleted) {
                mailQueue.removeListener("global:completed", onCompleted);
            }
            if (onFailed) {
                mailQueue.removeListener("global:failed", onFailed);
            }
        };
        const jobsFinished = new Promise<void>((resolve, reject) => {
            onCompleted = (jobId): void => {
                pendingJobIds.delete(String(jobId));
                if (pendingJobIds.size === 0) {
                    resolve();
                }
            };
            onFailed = (jobId, error): void => {
                void mailQueue.getJob(jobId).then((job) => {
                    if (!job || job.attemptsMade >= (job.opts.attempts || 1)) {
                        reject(new Error(error));
                    }
                }).catch(reject);
            };

            mailQueue.on("global:completed", onCompleted);
            mailQueue.on("global:failed", onFailed);
        });

        processor = mailQueue.process(async (job) => {
            await mailProvider.sendMail(job.data);
        });
        await jobsFinished;
        console.info(`${pendingJobs.length} e-mail(s) processado(s).`);
    } finally {
        removeListeners();
        await mailQueue.close();
        if (processor) {
            await processor;
        }
    }
}

if (require.main === module) {
    processPendingEmails(new MailtrapProvider()).catch((error: unknown) => {
        console.error("Falha ao processar a fila de e-mails:", error);
        process.exitCode = 1;
    });
}
