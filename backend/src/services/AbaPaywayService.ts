import crypto from 'crypto';

export interface CreatePurchasePayload {
  amount: number | string;
  currency?: 'USD' | 'KHR';
  tranId?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  items?: Array<{ name: string; quantity: number | string; price: number | string }>;
  shipping?: number | string;
  paymentOption?: string; // e.g. 'abapay', 'cards', 'abapay_khqr'
  returnUrl?: string;
  cancelUrl?: string;
  continueSuccessUrl?: string;
  returnDeeplink?: string;
  customFields?: string;
  returnParams?: string;
}

export interface PurchaseResponseData {
  success: boolean;
  tranId: string;
  amount: string;
  currency: string;
  qrString?: string;
  qrImage?: string;
  abapayDeeplink?: string;
  appStore?: string;
  playStore?: string;
  description?: string;
  rawStatus?: any;
  formFields: Record<string, string>;
  message?: string;
}

export interface CheckTransactionResponseData {
  success: boolean;
  tranId: string;
  isPaid: boolean;
  paymentStatus: string;
  paymentStatusCode: number | string;
  totalAmount: number;
  paymentCurrency?: string;
  transactionDate?: string;
  raw?: any;
}

export class AbaPaywayService {
  private static get merchantId(): string {
    return process.env.ABA_PAYWAY_MERCHANT_ID || 'ec480766';
  }

  private static get apiKey(): string {
    return process.env.ABA_PAYWAY_API_KEY || '617DCA1FD3F8E6E9938F94A83524EAAE5449F6AF';
  }

  private static get purchaseUrl(): string {
    return process.env.ABA_PAYWAY_PURCHASE_URL || 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase';
  }

  private static get checkUrl(): string {
    return process.env.ABA_PAYWAY_CHECK_URL || 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/check-transaction-2';
  }

  /**
   * Generates a UTC timestamp in YYYYMMDDHHmmss format required by ABA PayWay
   */
  public static getReqTime(): string {
    return new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  }

  /**
   * Format amount according to currency
   * USD requires 2 decimal places (e.g. "10.00")
   * KHR requires whole numbers (e.g. "40000")
   */
  public static formatAmount(amount: number | string, currency = 'USD'): string {
    const num = Number(amount) || 0;
    if (currency.toUpperCase() === 'KHR') {
      return Math.round(num).toString();
    }
    return num.toFixed(2);
  }

  /**
   * Generates HMAC-SHA512 hash encoded in Base64 for ABA PayWay Purchase API
   * Strictly follows ABA PayWay's parameter concatenation order:
   * req_time + merchant_id + tran_id + amount + items + shipping +
   * firstname + lastname + email + phone + type + payment_option +
   * return_url + cancel_url + continue_success_url + return_deeplink +
   * currency + custom_fields + return_params + payout + lifetime +
   * additional_params + google_pay_token + skip_success_page
   */
  public static generatePurchaseHash(fields: {
    req_time: string;
    merchant_id: string;
    tran_id: string;
    amount: string;
    items?: string;
    shipping?: string;
    firstname?: string;
    lastname?: string;
    email?: string;
    phone?: string;
    type?: string;
    payment_option?: string;
    return_url?: string;
    cancel_url?: string;
    continue_success_url?: string;
    return_deeplink?: string;
    currency?: string;
    custom_fields?: string;
    return_params?: string;
    payout?: string;
    lifetime?: string;
    additional_params?: string;
    google_pay_token?: string;
    skip_success_page?: string;
  }): string {
    const b4hash =
      (fields.req_time || '') +
      (fields.merchant_id || '') +
      (fields.tran_id || '') +
      (fields.amount || '') +
      (fields.items || '') +
      (fields.shipping || '') +
      (fields.firstname || '') +
      (fields.lastname || '') +
      (fields.email || '') +
      (fields.phone || '') +
      (fields.type || 'purchase') +
      (fields.payment_option || '') +
      (fields.return_url || '') +
      (fields.cancel_url || '') +
      (fields.continue_success_url || '') +
      (fields.return_deeplink || '') +
      (fields.currency || 'USD') +
      (fields.custom_fields || '') +
      (fields.return_params || '') +
      (fields.payout || '') +
      (fields.lifetime || '') +
      (fields.additional_params || '') +
      (fields.google_pay_token || '') +
      (fields.skip_success_page || '');

    return crypto.createHmac('sha512', this.apiKey).update(b4hash).digest('base64');
  }

  /**
   * Initiates a purchase transaction with ABA PayWay Sandbox
   */
  public static async createPurchase(payload: CreatePurchasePayload): Promise<PurchaseResponseData> {
    const req_time = this.getReqTime();
    const merchant_id = this.merchantId;
    const currency = (payload.currency || 'USD').toUpperCase();
    const amount = this.formatAmount(payload.amount, currency);
    const tran_id = payload.tranId || `TXN${Date.now()}`;
    const firstname = payload.firstname || 'Salon';
    const lastname = payload.lastname || 'Customer';
    const email = payload.email || 'customer@salon.com';
    const phone = payload.phone || '012345678';
    const type = 'purchase';
    const payment_option = payload.paymentOption || '';
    const return_url = payload.returnUrl ? Buffer.from(payload.returnUrl).toString('base64') : '';
    const cancel_url = payload.cancelUrl ? Buffer.from(payload.cancelUrl).toString('base64') : '';
    const continue_success_url = payload.continueSuccessUrl ? Buffer.from(payload.continueSuccessUrl).toString('base64') : '';
    const return_deeplink = payload.returnDeeplink ? Buffer.from(payload.returnDeeplink).toString('base64') : '';
    const custom_fields = payload.customFields || '';
    const return_params = payload.returnParams || '';
    const shipping = payload.shipping ? this.formatAmount(payload.shipping, currency) : '';
    const items = payload.items && payload.items.length > 0
      ? Buffer.from(JSON.stringify(payload.items)).toString('base64')
      : '';

    const hash = this.generatePurchaseHash({
      req_time,
      merchant_id,
      tran_id,
      amount,
      items,
      shipping,
      firstname,
      lastname,
      email,
      phone,
      type,
      payment_option,
      return_url,
      cancel_url,
      continue_success_url,
      return_deeplink,
      currency,
      custom_fields,
      return_params,
    });

    const formFields: Record<string, string> = {
      req_time,
      merchant_id,
      tran_id,
      amount,
      firstname,
      lastname,
      email,
      phone,
      type,
      currency,
      hash,
    };

    if (items) formFields.items = items;
    if (shipping) formFields.shipping = shipping;
    if (payment_option) formFields.payment_option = payment_option;
    if (return_url) formFields.return_url = return_url;
    if (cancel_url) formFields.cancel_url = cancel_url;
    if (continue_success_url) formFields.continue_success_url = continue_success_url;
    if (return_deeplink) formFields.return_deeplink = return_deeplink;
    if (custom_fields) formFields.custom_fields = custom_fields;
    if (return_params) formFields.return_params = return_params;

    // Send FormData to ABA PayWay purchase endpoint
    const formData = new FormData();
    for (const [key, value] of Object.entries(formFields)) {
      formData.append(key, value);
    }

    try {
      const response = await fetch(this.purchaseUrl, {
        method: 'POST',
        body: formData,
      });

      const responseText = await response.text();
      let resJson: any = null;
      try {
        resJson = JSON.parse(responseText);
      } catch {
        resJson = null;
      }

      if (resJson && resJson.status && (resJson.status.code === '00' || resJson.description === 'success')) {
        return {
          success: true,
          tranId: tran_id,
          amount,
          currency,
          qrString: resJson.qrString,
          qrImage: resJson.qrImage,
          abapayDeeplink: resJson.abapay_deeplink,
          appStore: resJson.app_store,
          playStore: resJson.play_store,
          description: resJson.description,
          rawStatus: resJson.status,
          formFields,
        };
      }

      return {
        success: false,
        tranId: tran_id,
        amount,
        currency,
        message: resJson?.status?.message || resJson?.description || responseText || 'Failed to initiate ABA PayWay transaction',
        formFields,
      };
    } catch (error: any) {
      return {
        success: false,
        tranId: tran_id,
        amount,
        currency,
        message: error.message || 'Error connecting to ABA PayWay API',
        formFields,
      };
    }
  }

  /**
   * Checks the real-time status of a transaction in ABA PayWay Sandbox
   */
  public static async checkTransaction(tranId: string): Promise<CheckTransactionResponseData> {
    const req_time = this.getReqTime();
    const merchant_id = this.merchantId;
    const b4hash = req_time + merchant_id + tranId;
    const hash = crypto.createHmac('sha512', this.apiKey).update(b4hash).digest('base64');

    const formData = new FormData();
    formData.append('req_time', req_time);
    formData.append('merchant_id', merchant_id);
    formData.append('tran_id', tranId);
    formData.append('hash', hash);

    try {
      const response = await fetch(this.checkUrl, {
        method: 'POST',
        body: formData,
      });

      const resJson: any = await response.json();
      const data = resJson?.data;
      const status = resJson?.status;

      // Status codes: 0 = APPROVED / PAID, 2 = PENDING, 4 = REFUNDED, etc.
      const paymentStatus = (data?.payment_status || 'PENDING').toUpperCase();
      const statusCode = data?.payment_status_code !== undefined ? data.payment_status_code : (paymentStatus === 'APPROVED' ? 0 : 2);
      const isPaid = paymentStatus === 'APPROVED' || paymentStatus === 'PAID' || statusCode === 0;

      return {
        success: String(status?.code) === '00' || String(status?.code) === '0' || Boolean(data),
        tranId,
        isPaid,
        paymentStatus,
        paymentStatusCode: statusCode,
        totalAmount: data?.total_amount || 0,
        paymentCurrency: data?.payment_currency || 'USD',
        transactionDate: data?.transaction_date,
        raw: resJson,
      };
    } catch (error: any) {
      return {
        success: false,
        tranId,
        isPaid: false,
        paymentStatus: 'UNKNOWN',
        paymentStatusCode: -1,
        totalAmount: 0,
        raw: { error: error.message },
      };
    }
  }
}
