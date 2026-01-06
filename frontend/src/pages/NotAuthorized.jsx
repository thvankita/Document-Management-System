const NotAuthorized = () => {
  return (
    <div className="h-screen flex items-center justify-center text-center bg-gray-100">
      <div>
        <h1 className="text-4xl font-bold text-red-600 mb-4">403 - Not Authorized</h1>
        <p className="text-lg text-gray-600">You do not have permission to view this page.</p>
      </div>
    </div>
  );
};

export default NotAuthorized;
