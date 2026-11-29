import api from './api';

export const paymentApi = {
  /**
   * Create an ABA PayWay purchase payment session
   * @param {Object} payload { amount, currency, tranId, firstname, lastname, email, phone, items }
   * @returns {Promise<Object>}
   */
  async createAbaPurchase(payload) {
    const response = await api.post('/payments/aba/create', payload);
    return response.data;
  },

  /**
   * Check real-time payment status
   * @param {string} tranId
   * @returns {Promise<Object>}
   */
  async checkAbaPayment(tranId) {
    const response = await api.post('/payments/aba/check', { tranId });
    return response.data;
  },

  /**
   * Simulate payment success in sandbox test mode
   * @param {string} tranId
   */
  async simulateSuccess(tranId) {
    const response = await api.post('/payments/aba/simulate-success', { tranId });
    return response.data;
  }
};

export default paymentApi;
