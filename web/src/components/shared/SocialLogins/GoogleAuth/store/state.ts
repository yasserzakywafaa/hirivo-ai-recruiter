import { GoogleAuthTypeEnum } from "../GoogleAuth";

export interface GoogleAuthInitialState {
  isFetching: boolean;
  authType?: GoogleAuthTypeEnum;
}

export interface GoogleAuthAIAnswerProps {
  title: string;
  statusCode: number;
  description: string;
}

export const getGoogleAuthInitialState = (): GoogleAuthInitialState => {
  return {
    isFetching: false,
    authType: undefined,
  };
};
