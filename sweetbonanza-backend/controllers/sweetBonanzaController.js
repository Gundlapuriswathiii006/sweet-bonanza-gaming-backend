// Controller for Sweet Bonanza game.
// Thin layer that delegates to the service and shapes HTTP responses.

class SweetBonanzaController {
  constructor(sweetBonanzaService) {
    this.sweetBonanzaService = sweetBonanzaService;
  }

  /**
   * Handle a single-spin Sweet Bonanza request.
   * Expects `userId` and `betAmount` in the request body.
   */
  async spinGame(req, res, next) {
    try {
      const { userId, betAmount } = req.body || {};

      const result = await this.sweetBonanzaService.spinGame(userId, Number(betAmount));

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      // Follow the simple, message-centric error style used across the Mines codebase.
      const message = error && error.message ? error.message : "Unexpected error during Sweet Bonanza spin";
      return res.status(400).json({
        success: false,
        message,
      });
    }
  }
}

module.exports = SweetBonanzaController;
