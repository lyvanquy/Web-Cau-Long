// Facebook API service for handling authentication
export interface FacebookUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  name: string;
  picture?: {
    data: {
      url: string;
    };
  };
}

export interface FacebookAuthResponse {
  accessToken: string;
  userID: string;
  expiresIn: number;
  signedRequest: string;
}

declare global {
  interface Window {
    FB: any;
    fbAsyncInit: () => void;
  }
}

class FacebookService {
  private isInitialized = false;
  private appId: string;

  constructor() {
    this.appId = import.meta.env.VITE_FACEBOOK_APP_ID || '';
  }

  /**
   * Initialize Facebook SDK
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve) => {
      // Load Facebook SDK script
      if (!document.getElementById('facebook-jssdk')) {
        const script = document.createElement('script');
        script.id = 'facebook-jssdk';
        script.src = 'https://connect.facebook.net/vi_VN/sdk.js';
        document.head.appendChild(script);
      }

      // Initialize Facebook SDK
      window.fbAsyncInit = () => {
        window.FB.init({
          appId: this.appId,
          cookie: true,
          xfbml: true,
          version: 'v18.0',
        });

        this.isInitialized = true;
        resolve();
      };
    });
  }

  /**
   * Check login status
   */
  async getLoginStatus(): Promise<any> {
    await this.initialize();
    
    return new Promise((resolve) => {
      window.FB.getLoginStatus((response: any) => {
        resolve(response);
      });
    });
  }

  /**
   * Login with Facebook
   */
  async login(): Promise<FacebookAuthResponse> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      window.FB.login((response: any) => {
        if (response.authResponse) {
          resolve(response.authResponse);
        } else {
          reject(new Error('Facebook login failed or was cancelled'));
        }
      }, {
        scope: 'email,public_profile'
      });
    });
  }

  /**
   * Get user information
   */
  async getUserInfo(accessToken: string): Promise<FacebookUser> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      window.FB.api('/me', {
        fields: 'id,email,first_name,last_name,name,picture.type(large)',
        access_token: accessToken
      }, (response: any) => {
        if (response && !response.error) {
          resolve(response);
        } else {
          reject(new Error(response?.error?.message || 'Failed to get user info'));
        }
      });
    });
  }

  /**
   * Logout from Facebook
   */
  async logout(): Promise<void> {
    await this.initialize();

    return new Promise((resolve) => {
      window.FB.logout(() => {
        resolve();
      });
    });
  }
}

export const facebookService = new FacebookService();