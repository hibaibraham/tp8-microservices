const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const tvShowProtoPath = 'tvShow.proto';
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const tvShowService = {
  getTvshow: (call, callback) => {
    const tv_show = {
      id: call.request.tv_show_id,
      title: 'Exemple de série TV',
      description: 'Ceci est un exemple de série TV.',
    };
    callback(null, { tv_show });
  },

  searchTvshows: (call, callback) => {
    const tv_shows = [
      {
        id: '1',
        title: 'Breaking Bad',
        description: 'Un professeur de chimie devient criminel.',
      },
      {
        id: '2',
        title: 'Game of Thrones',
        description: 'La guerre pour le trône de fer.',
      },
    ];
    callback(null, { tv_shows });
  },
};

const server = new grpc.Server();
server.addService(tvShowProto.TVShowService.service, tvShowService);

const port = 50052;
server.bindAsync(
  `0.0.0.0:${port}`,
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error('Erreur:', err);
      return;
    }
    console.log(`Microservice Séries TV démarré sur le port ${port}`);
  }
);