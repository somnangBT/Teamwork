// Sample base64 ABA PayWay KHQR data URI for sandbox fallback
const DEFAULT_SANDBOX_QR_IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAADICAYAAACtWK6eAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAPn0lEQVR4nO2deait0xvHF64r0zVPcSOU6Q8yJGXmSrnFNf5FiAyRoQyRIWUW/xiTKLqXcKVIIvMQSpKxjEVmMs9+v9/z1j699t3r2Wu9z/O8e/v5fOrknH3Wu9Y6+5yv9axnurP+8z8SAIxkVgKALAgEQAGBACggEAAFBAKggEAAFBAIgAICAVBAIAAKCARAAYEAKCAQAIVOAllqqaW895G65Ey295F73mtMyR6Gn7esXftsbg+l61nGlKxt3asXtb9fThAABQQCoGAWiKWcJHeEWkyeYUqerzVtNEp+phJq951by2rClJhGJfPUjteer8ViqnGCACggEAAFV4HUHrVdxljMgtwatWaVNn+JKVEyxmKSaT+D9ecbNybC89RlDa9Kck4QAAUEAqAwlQLpckx7Bbe6BLRKsJhV1uBlLV4B1ZIg6LQzlQIBmBYQCIDCVAqk9DjOjYs2pay5TrXU/jye+7Pkiv0/9CScSoEATAsIBEDBVSDRJoV1HxG5R8Nr1b4HFjOny/5y85bgVRbQR36dF5wgAAoIBEDBLJDooM/wceplFkS8XvpM7V69xg8T/X50yfuymMcRcIIAKCAQAIVOAon2IkSZCzk8vUSW/COvqrkuJmCXuUbRxSwtmWtScIIAKCAQAIXe+2L1UbxvCdb17S2J8MpZ16s1My3etC4maoQ3LQcnCIACAgFQcO2LVXv8Wz0eEaZe361Hc3NZvE25/WhzRfwec5R62Wpfj+izxgkCoIBAABQQCIDCRCPpUWWbXglvXVyIXnZwVO2F5XdncfOWljh79TCmcRxADyAQAAXXehCvRLjS49HryPcsYy3Zay0Ws6NLvUVE3+JS0yu6dzBuXgBHEAiAwkQj6Z69W2uTGEtMMk9z0Bphrl0vNz63d69Iem6tLl4skhUBphwEAqAw0X8nvUuQx+Khin523Pdq8Kq9KE32zJlbXnuyerFIVgSYQhAIgEIvvXm9vEel4yy5TtY8KYunp88A3fAzljqRHJMsCfaCEwRAAYEAKIT9O+mWAFOUF6tkDWuDtxJzshZL0FDzEkWUAZfQJVfMsicChQBBIBAABdeKQmuq86jxXbqGeKVMlzxbmktUOyaHZ05Yn541a0VmG0veWC2cIAAKCARAYWpysbp4fGqP1IhmCVYTsHaMpZqulOgKy9Lfm1cwklwsgCAQCICCa0VhG68+rl32UXLU1mLNJar1uFmqM9uUBl1LnvHKxar1OFrXtsAJAqCAQAAUwvpiWarPrIG46OYHpZ6XiMBaybrWNbwCvrlnu3iuvCpDa+EEAVBAIAAKYd3dLV4sq6fLKz28iwln8aBFmIZdgq61c1lMGE/TkFwsgJ5BIAAKrl6sNlFF/bm1vYJv1j15zev1M3RJJy/ZU21OWImHc/h7JWuTiwUwQRAIgELvuVjW+S25SH00BKg95mtT2a2BNIupF5GLNcykvH05OEEAFBAIgAICmTC33npr2mmnndI666yTVllllcZk+Oqrr9IHH3yQXn/99fToo4+mZ555Jn388cfpt99+S9AvvSQr1s7jlWimrRGV6Fhrdx955JFLvLbGGms0H9ttt1064ogjlvje119/ra7bxY1aMqaPhMFad25UfdEATpB/GDfccEO66qqr0ksvvZQgHgQSzIorrpgOOuig7Pfffffd9Pbbb6cvvvgi/fzzzzPPrLfeemmDDTZIm2+++d/GH3rooWmvvfZKp5xySrr77rsxu4IxdzXxSp6zHsGWZ70ixOO+N+D3339PixcvTo899lh64403mrvGN99887cx6667btpwww3TDjvskObNm5d222235o4iiJl1yy23pDvuuGPsXkv3Z+mW4pXRULo/y++RSPqUMHv27JGvP/jgg+nmm29OTz/99Mi7xIBPP/20+XjhhRfSnXfemXbdddd00kknpT322KP5/nLLLZcgHgQSxCGHHLLEa9dff3266KKL0meffVY115dfftmcOCKWc889N51wwgkJ+qEXgXh6PKyN3UY962ky5p6//PLL08UXX5y+//771BVx9Z511lnpu+++a/5rxZL4OMlkxdzreLH+oYjnqUQcA/Pp8ccfz46ROWSulVdeOZ144okJYkEgwcgf+zhxyH1ihRVWSPfee2/z9cYbb5x++OGH9Mcff4wcL3OJqSaX+P322y9BHGH1IJbx1mQ7r9qQHLk55WJ+0003peOOO675+ttvv03XXnttYxrlWGmlldJpp52WDj744LTaaqs1rz3yyCPNPLfddltWJHKPkcv+Pvvsk5Zddtmin6305/AK/EUlK+bWKHm9Fk4QR9Zff/101FFHzXz95JNPpqeeeio7fumll07nnXdeOvPMM5uvX3311eY02X777Zv4x08//ZQWLlyYfV48YXJ5P+ywwxLEgEAc2Xnnnf/m3pWTQDxQObbeeus0f/785vPrrrsu3XjjjU2s45prrmniH4cffnh64IEHmkv5KMRNLLEUBBLHRHvz5rCWutbuw6sGYe+99575/K233hqbDrLmmms2l21BTKrXXnut+fzCCy9MF1xwQRNlnzNnTlYgggQaZdwmm2zSfC1mmTUXq42lS0uXdSP+Pii5nRK22mqrmc8/+uij9OGHH6rj5Y7y448/Np+ff/75jVdKUk4eeuih9OabbzYmlmT2akgUXlJVBgKRzGDwA4E4stFGG818/sknnzSRcI0XX3wx3X///c19Qy7p22yzTZPefvvtt6fnnnuuaE1JURFRDZC0efAjLN3d69lSE8HST9bL3JIcqQGDk2EcV1xxRfr111/TqaeemjbddNPmQ+4eixYtSieffHL65Zdfxs4xSHIUBjUlo/Y6vF/PNPVxdJnTsld6804h8ouotY/loi33Dbmgn3766WnfffdNW2yxRTrmmGPSMsssk44//viqjN2IaPK/GQTiiNwpVl111ebz5ZdfvupZMcnOOOOMdPXVVze5VuL+lUu/JCmK2aUh6fEDxt1ZoA5zb96SSkCv5nKl3yvpFFK7v9qfYa211moCf8Np7G3kUi+u4c8//7zJ8pWTQoQip4mIROpB5s6dmzQkLV5qRwaImVdqMkbnteXGlGIJRrbBizWFbLbZZo0ApJ48x4477tiIQTjggAOaC7sgHqlZs2Y194/2/WIUkm4iQoIYEEgQ8ke+5ZZbqgKRKPvLL7+ctt1223TZZZelXXbZJf31119NcZSYas8++2x6/vnn1XUkoDhcdQh+hAUKc1hzt7y8UrWN3LqkVe+5557pnnvuyRZGvfPOO+nSSy9taszlj7z9hy5xkHPOOUeNpUigsR2cFBNN5nj//fdH7nsYr6Z1XsHYmnHjIBfrH8CBBx7YuGsHptMo7rvvvvTKK680l3FJbJRf7NFHH91E4d977z11fnlm9913n/laWghpiZFQDwIJRLJsxV0rZpJcxEfx559/NieJfEhWrwjkrrvuGju3JEZKCe6gTl3uKiI2mjj40kug0LOnUW2Vmpd3puT1UUgyosQ5zj777LEFU3JpL0FS5MX8GhRYCZLUOMj9Ks3Fqn1vIhpmTDucID0gOVaScHjJJZeoIpHcq3GIOKQufbia8Morr1SbQEA3EEggUuwk7lpBThAxh6S6sOs9Ye21125Oo1GltjSSiyFMIF6mUFTqu1dadS7XSaLbUjbbRoJ/4mWSy7i4eLVakTarr756E1A89thjZ+pHBmtL6a2cTKXmoCWYa3n/rE0bcvNGtakdwAkSRC5ZUe4NEvd44oknmhQS+T+/uHKHM38lCi+BRomliLt4wYIFS/TaktiJdEvhYh4HApkAYmrtv//+zYcUVkntiKSYDEQleVySqiLR+EGdxyjEXBsXaQcbrgKprT6r7cU0PM7L++TpAcvNJRFvSUYUE6mdyDgcIByH9OMVk0piJ1bPUB9NGMat2+WZksBuDnKxphQxpSR1XYQi5pI0d8i1J9WQjilaAiT4gkB6RNywDz/8cNMrS+4OcvGWVBG5a0g1YrvgKgfi6Bdzd/c2Xq0pS+nzqG1TWrHXx3rjXtfeC0tulaVVaVTQEC8WQM8gEACFsHR3S7CuS+vRPo/z0irHCK+e1XyMyFnLjSnJ+yo1UXN4vjej4AQBUEAgAAoIBEDBtatJbkyOqMZx0c3OrK7TiCZo1nqaNhHN+XLjo9zQJeNL4AQBUEAgAAqubl6vxl2lnTgsLr6oZnYWc6gPl7Rl3truL9bofu37FFHKywkCoIBAABTCuppYosgaXk3hclhLT70a23mZj6WZCNZ5a/D8XVvGl8AJAqCAQAAUwrxYEcHELnvKvd63FyuiVqaLeWYprS1Zu2StqBqQiGAxJwiAAgIBUHAtuS2h1swpPSotzcQs3o8u+7OsXdvdo7RxXO2YEqJMwIiy5hycIAAKCARAISzdPTe+5PUuKdC5MRE9Z9uUNo7zMmc830sLlqZ9XUxAr5R/Sm4BHEEgAApT+Y94aiaSxRtk2atnQCraS9SmNKhZu57F1C3tulLyeu08tXCCACggEACF3gOFbaICXTmsTc1K1vVKIY8KxtYGYb28Sp6p6BEBwRycIAAKCARAoReBdDGlSohIo7f2YpqkV6pkfIRp1EdTjtyYknktf2ecIAAKCARAwZyLlaPPlGRt7Unm89Tuw6vSMDfeOleOiGCx9gx9sQCmBAQCoGAOFEaYMKVEm2tdvCJe+Vt9v69eHqqo/DVrGn1XOEEAFBAIgIJr69GS163BH0ufphKsga4SIvpilXrDLHN5BRA9e53l8DK3OEEAFBAIgEJYoLCEvivzIoJKfQc+a8eUmqi5MRaT06sXWOk4+mIB9AwCAVBAIAAKExWIZ/5+rUvRa+3SxnE5vKLTVrxcydZ7QES0nnoQgCAQCIDCRLuatPFMYLPOO8Bq6uX2YUkMtJoR0SZMbi1Pszn62TacIAAKCARAoffevG2iIq1e3har2VcbuY8oXdW8bCVzeSUoRpnQJc/ixQIIAoEAKLgKJCIw1uX5iGfbWOsZLEmT1pLbSTXbs3oBS8ZHBFE5QQAUEAiAwtQLxNpbtuRZyzHt6Z2xlL2WruXV+7ZkT1Geq6jOKaOYeoEATBIEAqAw9QIp9UZEN2nz7MQRkbtU+qzFhPR6b/rwuHkx9QIBmCQIBEDBVSARR59nPlTJvJY0bu17td6diDRzbe2ICkvP6kKLJ88CJwiAAgIBUAjrzeuFtc9sbrzFI6Md8dH/XICl6rB03jYW06vExBxeN8KzRkUhQBAIBEBhor15o+a3VAv2sbZlH9ZKSK+f26siM+r9JhcLoAcQCIACAgFQQCAACggEQAGBACggEAAFBAKggEAAFBAIgAICAVD4L8Rzqh/xFeJbAAAAAElFTkSuQmCC';

// In-memory payment store for mock transaction status tracking
const mockTransactions = new Map();

export default function setupPaymentMock(mock) {
  // POST /payments/aba/create
  mock.onPost(/\/payments\/aba\/create/).reply(async (config) => {
    let payload = {};
    try {
      payload = JSON.parse(config.data || '{}');
    } catch {
      payload = {};
    }

    const tranId = payload.tranId || `TXN${Date.now()}`;
    const amount = Number(payload.amount || 0).toFixed(2);
    const currency = payload.currency || 'USD';

    // Store in mock memory
    mockTransactions.set(tranId, {
      tranId,
      amount,
      currency,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    });

    return [
      200,
      {
        status: 'OK',
        data: {
          success: true,
          tranId,
          amount,
          currency,
          qrString: `00020101021230510016abaakhppxxx@abaa01151111111111111110208ABA Bank5204599953038405404${amount}5802KH5909Salon Store60006232050701285350717${tranId}6304ABCD`,
          qrImage: DEFAULT_SANDBOX_QR_IMAGE,
          abapayDeeplink: `abamobilebank://ababank.com?type=payway&qrcode=${tranId}`,
          appStore: 'https://itunes.apple.com/al/app/aba-mobile-bank/id968860649?mt=8',
          playStore: 'https://play.google.com/store/apps/details?id=com.paygo24.ibank',
          description: 'success',
          formFields: {
            merchant_id: 'ec480766',
            tran_id: tranId,
            amount,
            currency,
            req_time: new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14)
          }
        }
      }
    ];
  });

  // POST /payments/aba/check
  mock.onPost(/\/payments\/aba\/check/).reply((config) => {
    let payload = {};
    try {
      payload = JSON.parse(config.data || '{}');
    } catch {
      payload = {};
    }

    const tranId = payload.tranId;
    const existing = mockTransactions.get(tranId);

    // If marked approved or if requested
    const isPaid = existing ? existing.status === 'APPROVED' || existing.status === 'PAID' : false;

    return [
      200,
      {
        status: 'OK',
        data: {
          success: true,
          tranId,
          isPaid,
          paymentStatus: isPaid ? 'APPROVED' : 'PENDING',
          paymentStatusCode: isPaid ? 0 : 2,
          totalAmount: existing ? existing.amount : 0,
          paymentCurrency: existing ? existing.currency : 'USD',
          transactionDate: new Date().toISOString()
        }
      }
    ];
  });

  // POST /payments/aba/simulate-success (utility for sandbox demo testing)
  mock.onPost(/\/payments\/aba\/simulate-success/).reply((config) => {
    let payload = {};
    try {
      payload = JSON.parse(config.data || '{}');
    } catch {
      payload = {};
    }
    const tranId = payload.tranId;
    if (tranId && mockTransactions.has(tranId)) {
      const tx = mockTransactions.get(tranId);
      tx.status = 'APPROVED';
      mockTransactions.set(tranId, tx);
    }
    return [200, { status: 'OK', message: 'Transaction simulated as APPROVED' }];
  });
}
