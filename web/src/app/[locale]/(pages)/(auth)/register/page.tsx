import { Container } from "@mui/material";
import RegisterForm from "@/src/components/shared/RegisterForm/RegisterForm";

const RegisterPage = async () => {
  return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
      <RegisterForm />
    </Container>
  );
};

export default RegisterPage;
