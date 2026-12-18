import 'package:flutter_test/flutter_test.dart';
import 'package:yummy_foods_sales/main.dart';

void main() {
  testWidgets('YummyFoodsApp renders splash branding cleanly', (WidgetTester tester) async {
    await tester.pumpWidget(const YummyFoodsApp());

    expect(find.text('YUMMY FOODS'), findsOneWidget);
    expect(find.text('Sales Intelligence & Distribution'), findsOneWidget);
  });
}
