import 'package:material_ui/material_ui.dart';

class ScreenTimeCard extends StatelessWidget {
  final Duration remainingTime;
  final double progress;

  const ScreenTimeCard({
    super.key,
    required this.remainingTime,
    required this.progress,
  });

  String _formatDuration(Duration duration) {
    final hours = duration.inHours;
    final minutes = duration.inMinutes.remainder(60);

    if (hours > 0) {
      return '${hours}h ${minutes.toString().padLeft(2, '0')}min';
    }

    return '$minutes min';
  }

  @override
  Widget build(BuildContext context) {
    final safeProgress = progress.clamp(0.0, 1.0);

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFFE7F3EE),
        borderRadius: BorderRadius.circular(24),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'TEMPS D’ÉCRAN RESTANT',
            style: TextStyle(
              color: Color(0xFF286B56),
              fontSize: 12,
              fontWeight: FontWeight.w700,
              letterSpacing: 1,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            _formatDuration(remainingTime),
            style: const TextStyle(
              color: Color(0xFF245B49),
              fontSize: 28,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 14),
          ClipRRect(
            borderRadius: BorderRadius.circular(20),
            child: LinearProgressIndicator(
              value: safeProgress,
              minHeight: 9,
              backgroundColor: const Color(0xFFC9DFD4),
              color: const Color(0xFF398B70),
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Profite bien de ton temps !',
            style: TextStyle(
              color: Color(0xFF477B6B),
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }
}
