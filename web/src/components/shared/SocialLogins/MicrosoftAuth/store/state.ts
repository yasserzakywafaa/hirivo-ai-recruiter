import { MicrosoftAuthTypeEnum } from "../MicrosoftAuth";

export interface MicrosoftAuthInitialState {
  isFetching: boolean;
  authType?: MicrosoftAuthTypeEnum;
}

export interface MicrosoftAuthAIAnswerProps {
  title: string;
  statusCode: number;
  description: string;
}

export const getMicrosoftAuthInitialState = (): MicrosoftAuthInitialState => {
  return {
    isFetching: false,
    authType: undefined,
  };
};
