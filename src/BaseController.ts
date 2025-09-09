import ApplicationBot from "./ApplicationBot";

export default abstract class BaseController {
    bot: ApplicationBot

    protected constructor(bot: ApplicationBot) {
        this.bot = bot;
    }
}