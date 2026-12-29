module.exports = function (grunt) {
  // Preserve the existing commands. Serve source files without rewriting dist.
  grunt.registerTask('build', 'Build both portfolio pages', function () {
    require('./scripts/build.cjs')();
  });

  grunt.initConfig({
    connect: {
      server: {
        options: {
          base: 'src',
          port: 8000,
          livereload: true,
          open: true
        }
      }
    },
    watch: {
      portfolio: {
        files: ['src/*.html', 'src/css/**', 'src/js/**', 'src/images/**', 'src/fonts/**'],
        options: { livereload: true }
      }
    }
  });

  grunt.registerTask('serve', 'Preview the portfolio', function () {
    grunt.loadNpmTasks('grunt-contrib-connect');
    grunt.loadNpmTasks('grunt-contrib-watch');
    grunt.task.run(['connect:server', 'watch:portfolio']);
  });
};
