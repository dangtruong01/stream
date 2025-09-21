import Container from '../../components/common/Container';

interface ICreateLiveLayout {
  children: React.ReactNode;
}

const CreateLiveLayout = ({ children }: ICreateLiveLayout) => {
  return <Container className="bg-theme-d800">{children}</Container>;
};

export default CreateLiveLayout;
