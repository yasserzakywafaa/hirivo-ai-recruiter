export interface BookDiscoveryCallInitialState {
  isFetching: boolean;
  contactForm: BookDiscoveryCallFormState;
}

export interface BookDiscoveryCallFormState {
  name: string;
  email: string;
  companyName: string;
  phoneNumber: string;
}

export const getBookDiscoveryCallInitialState =
  (): BookDiscoveryCallInitialState => {
    return {
      isFetching: false,
      contactForm: {
        name: "",
        email: "",
        companyName: "",
        phoneNumber: "",
      },
    };
  };
