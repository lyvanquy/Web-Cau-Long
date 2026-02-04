declare global {
  interface Window {
    google: any;
    gapi: any;
  }
}

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  locale?: string;
}

export interface GoogleAuthResponse {
  access_token?: string;
  id_token: string;
  scope?: string;
  expires_in?: number;
}

class GoogleService {
  private clientId: string;
  private isInitialized = false;

  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  }

  /**
   * Initialize Google Identity Services (modern approach)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve, reject) => {
      if (window.google?.accounts?.id) {
        this.isInitialized = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.isInitialized = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
      document.head.appendChild(script);
    });
  }

  /**
   * Sign in with Google using popup
   */
  async login(): Promise<GoogleAuthResponse & { user: GoogleUser }> {
    await this.initialize();

    return new Promise((resolve, reject) => {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google OAuth2 not available'));
        return;
      }

      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: this.clientId,
        scope: 'openid email profile',
        callback: async (response: any) => {
          try {
            if (response.error) {
              reject(new Error(response.error_description || 'Google login failed'));
              return;
            }

            // Get user info using access token
            const userInfo = await this.getUserInfo(response.access_token);
            
            resolve({
              access_token: response.access_token,
              id_token: response.access_token, // We'll use access token as fallback
              user: userInfo,
            });
          } catch (error) {
            reject(error);
          }
        },
        error_callback: (error: any) => {
          reject(new Error(error.message || 'Google login failed'));
        },
      });

      client.requestAccessToken();
    });
  }

  /**
   * Get user info using access token
   */
  private async getUserInfo(accessToken: string): Promise<GoogleUser> {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user info from Google');
    }

    const data = await response.json();
    
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      given_name: data.given_name,
      family_name: data.family_name,
      picture: data.picture,
      locale: data.locale,
    };
  }

  /**
   * Alternative method using Google Identity Services (One Tap)
   */
  initializeGoogleIdentity(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.google) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => {
        window.google.accounts.id.initialize({
          client_id: this.clientId,
          callback: this.handleCredentialResponse.bind(this),
        });
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
      document.head.appendChild(script);
    });
  }

  /**
   * Handle credential response from Google Identity Services
   */
  private handleCredentialResponse(response: any): void {
    console.log('Google credential response:', response);
    // This will be handled by the component that calls the login
  }

  /**
   * Render Google One Tap
   */
  async renderOneTap(elementId: string): Promise<void> {
    await this.initializeGoogleIdentity();
    
    window.google.accounts.id.renderButton(
      document.getElementById(elementId),
      {
        theme: 'outline',
        size: 'large',
        type: 'standard',
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: '100%',
      }
    );
  }

  /**
   * Prompt Google One Tap
   */
  async promptOneTap(): Promise<void> {
    await this.initializeGoogleIdentity();
    window.google.accounts.id.prompt();
  }

  /**
   * Sign out from Google
   */
  async logout(): Promise<void> {
    if (!this.isInitialized) return;

    const authInstance = window.gapi.auth2.getAuthInstance();
    if (authInstance) {
      await authInstance.signOut();
    }
  }

  /**
   * Check if user is signed in
   */
  isSignedIn(): boolean {
    if (!this.isInitialized) return false;

    const authInstance = window.gapi.auth2.getAuthInstance();
    return authInstance ? authInstance.isSignedIn.get() : false;
  }

  /**
   * Get current user info
   */
  getCurrentUser(): GoogleUser | null {
    if (!this.isSignedIn()) return null;

    const authInstance = window.gapi.auth2.getAuthInstance();
    const googleUser = authInstance.currentUser.get();
    const profile = googleUser.getBasicProfile();

    return {
      id: profile.getId(),
      email: profile.getEmail(),
      name: profile.getName(),
      given_name: profile.getGivenName(),
      family_name: profile.getFamilyName(),
      picture: profile.getImageUrl(),
    };
  }
}

export const googleService = new GoogleService();