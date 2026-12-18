import 'dart:io';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Color(0xFF17076E),
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFF050032),
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );
  runApp(const YummyFoodsApp());
}

class YummyFoodsApp extends StatelessWidget {
  const YummyFoodsApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Yummy Foods Sales',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF17076E),
          primary: const Color(0xFF17076E),
          secondary: const Color(0xFFEA580C),
        ),
        useMaterial3: true,
      ),
      home: const YummyWebShellPage(),
    );
  }
}

class YummyWebShellPage extends StatefulWidget {
  const YummyWebShellPage({super.key});

  @override
  State<YummyWebShellPage> createState() => _YummyWebShellPageState();
}

class _YummyWebShellPageState extends State<YummyWebShellPage> {
  HttpServer? _server;
  WebViewController? _controller;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _bootLocalServerAndWebView();
  }

  String _mimeTypeForPath(String path) {
    final lower = path.toLowerCase();
    if (lower.endsWith('.html')) return 'text/html; charset=utf-8';
    if (lower.endsWith('.css')) return 'text/css; charset=utf-8';
    if (lower.endsWith('.js')) return 'application/javascript; charset=utf-8';
    if (lower.endsWith('.json')) return 'application/json; charset=utf-8';
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    if (lower.endsWith('.svg')) return 'image/svg+xml';
    if (lower.endsWith('.webp')) return 'image/webp';
    return 'application/octet-stream';
  }

  Future<void> _bootLocalServerAndWebView() async {
    try {
      final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
      _server = server;
      server.listen((HttpRequest request) async {
        try {
          var reqPath = request.uri.path;
          if (reqPath == '/' || reqPath.isEmpty) {
            reqPath = '/index.html';
          }
          if (reqPath.startsWith('/')) {
            reqPath = reqPath.substring(1);
          }
          final String assetKey = reqPath.startsWith('app/')
              ? 'assets/web/${reqPath.substring(4)}'
              : 'assets/portal/$reqPath';
          ByteData data;
          try {
            data = await rootBundle.load(assetKey);
          } catch (_) {
            data = await rootBundle.load('assets/web/$reqPath');
          }
          final bytes = data.buffer.asUint8List();
          request.response.headers.set(
            HttpHeaders.contentTypeHeader,
            _mimeTypeForPath(reqPath),
          );
          request.response.headers.set(HttpHeaders.cacheControlHeader, 'no-cache');
          request.response.add(bytes);
          await request.response.close();
        } catch (_) {
          request.response.statusCode = HttpStatus.notFound;
          await request.response.close();
        }
      });

      final baseUrl = 'http://127.0.0.1:${server.port}/index.html';

      final controller = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(const Color(0xFF17076E))
        ..setNavigationDelegate(
          NavigationDelegate(
            onPageFinished: (_) {
              if (mounted) {
                setState(() => _isLoading = false);
              }
            },
          ),
        )
        ..loadRequest(Uri.parse(baseUrl));

      if (mounted) {
        setState(() {
          _controller = controller;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Failed to initialize Yummy Foods app: $e';
          _isLoading = false;
        });
      }
    }
  }

  @override
  void dispose() {
    _server?.close(force: true);
    super.dispose();
  }

  Future<void> _handleBackNavigation() async {
    final controller = _controller;
    if (controller != null && await controller.canGoBack()) {
      await controller.goBack();
      return;
    }
    if (mounted) {
      await SystemNavigator.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) {
          _handleBackNavigation();
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xFF17076E),
        body: SafeArea(
          child: Stack(
            children: [
              if (_controller != null)
                WebViewWidget(controller: _controller!),
              if (_isLoading)
                Container(
                  color: const Color(0xFF17076E),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(20),
                          child: Image.asset(
                            'assets/web/shared/images/logo.png',
                            width: 96,
                            height: 96,
                            fit: BoxFit.cover,
                          ),
                        ),
                        const SizedBox(height: 18),
                        const Text(
                          'YUMMY FOODS',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 22,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 1.1,
                          ),
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'Sales Intelligence & Distribution',
                          style: TextStyle(
                            color: Color(0xFFE3DFFF),
                            fontSize: 13,
                          ),
                        ),
                        const SizedBox(height: 22),
                        const SizedBox(
                          width: 28,
                          height: 28,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.8,
                            color: Color(0xFFEA580C),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              if (_error != null)
                Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Text(
                      _error!,
                      style: const TextStyle(color: Colors.white),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
