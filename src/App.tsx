import Layout from './components/Layout';
import CircleViewport from './components/CircleViewport';
import SearchBar from './components/SearchBar';

function App() {
  return (
    <Layout>
      <div className="flex flex-col items-center gap-6">
        <CircleViewport />
        <SearchBar />
      </div>
    </Layout>
  );
}

export default App;
