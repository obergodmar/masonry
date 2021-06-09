const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const webpack = require('webpack'); // to access built-in plugins
const nodeExternals = require('webpack-node-externals');
const CompressionPlugin = require('compression-webpack-plugin');

module.exports = () => {
  let plugins = [new webpack.ProgressPlugin()];

  if (process.env.NODE_ENV === 'production') {
    plugins = [...plugins, new CleanWebpackPlugin(), new CompressionPlugin()];
  }

  return {
    entry: './src/index.ts',
    externals: [nodeExternals()],
    module: {
      rules: [
        {
          exclude: /node_modules/,
          test: /\.([jt]s[x]?)$/,
          use: ['babel-loader'],
        },
        {
          include: path.resolve(__dirname, './src'),
          test: /\.scss$/,
          use: ['style-loader', 'css-loader', 'sass-loader'],
        },
        {
          test: /\.(png|jpg|gif)$/i,
          use: [
            {
              loader: 'url-loader',
              options: {
                limit: 8192,
              },
            },
          ],
        },
        {
          test: /\.svg$/i,
          use: [
            {
              loader: 'svg-url-loader',
              options: {
                encoding: 'base64',
                limit: 10000,
              },
            },
          ],
        },
      ],
    },
    output: {
      filename: 'index.js',
      library: '@celertech/celertech-react-grid',
      libraryTarget: 'umd',
      path: path.resolve(__dirname, 'dist'),
    },
    plugins,
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
    },
  };
};
